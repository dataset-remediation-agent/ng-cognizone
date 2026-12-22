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
    const src = this.route.snapshot.queryParams.src;
    const docsRoot = new URL('assets/docs/model-utils/', document.baseURI);
    let target = new URL('index.html', docsRoot);

    if (typeof src === 'string' && src.length > 0) {
      try {
        const requested = new URL(src, document.baseURI);
        if (
          requested.protocol === window.location.protocol &&
          requested.origin === window.location.origin &&
          requested.pathname.startsWith(docsRoot.pathname) &&
          /^(?:[\w$.-]+\/)*[\w$.-]+\.html$/.test(requested.pathname.slice(docsRoot.pathname.length))
        ) {
          target = requested;
        }
      } catch {
        // Malformed URLs fall back to the bundled documentation index.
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
