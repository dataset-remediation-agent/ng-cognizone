import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { CoreStateFacade } from '@app/core';

@Component({
  selector: 'app-completable',
  templateUrl: './completable.component.html',
  styleUrls: ['./completable.component.scss'],
})
export class CompletableComponent implements OnInit, OnDestroy {
  @ViewChild('docFrame')
  docFrame!: ElementRef<HTMLIFrameElement>;

  src?: SafeResourceUrl;

  constructor(
    private coreStateFacade: CoreStateFacade,
    private router: Router,
    private route: ActivatedRoute,
    private domSanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.coreStateFacade.setPageTitle('@cognizone/model-utils', 'Completable');
    const docsBase = new URL('assets/docs/model-utils/', document.baseURI);
    let target = new URL('index.html', docsBase);
    const src: unknown = this.route.snapshot.queryParams.src;

    if (typeof src === 'string') {
      try {
        const requested = new URL(src, document.baseURI);
        const page = requested.pathname.slice(docsBase.pathname.length);
        // Only trust static HTML pages inside the bundled model-utils docs.
        if (
          (requested.protocol === 'http:' || requested.protocol === 'https:') &&
          requested.origin === window.location.origin &&
          !requested.username &&
          !requested.password &&
          requested.pathname.startsWith(docsBase.pathname) &&
          /^(?:[\w-]+\/)*[\w.-]+\.html$/.test(page)
        ) {
          target = requested;
        }
      } catch {
        // Malformed URLs leave the default documentation page selected.
      }
    }

    this.src = this.domSanitizer.bypassSecurityTrustResourceUrl(target.href);
  }

  ngOnDestroy(): void {
    this.coreStateFacade.resetPageTitle();
  }

  ngAfterViewInit(): void {
    const iframe = this.docFrame.nativeElement;
    iframe.onload = e => {
      iframe.width = iframe.contentWindow?.document.body.scrollWidth.toString() ?? '';
      iframe.height = iframe.contentWindow?.document.body.scrollHeight.toString() ?? '';
      this.router.navigate([], { queryParams: { src: iframe.contentWindow?.location.href } });
    };

    // Called after ngAfterContentInit when the component's view has been initialized. Applies to components only.
    // Add 'implements AfterViewInit' to the class.
  }
}
