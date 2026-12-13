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
    let src = new URL('index.html', docsBase);
    const requestedSrc = this.route.snapshot.queryParams.src;

    if (typeof requestedSrc === 'string') {
      try {
        const requestedUrl = new URL(requestedSrc, document.baseURI);
        const page = requestedUrl.pathname.slice(docsBase.pathname.length);
        // Only generated HTML pages under the bundled model-utils docs are trusted.
        if (
          requestedUrl.protocol === docsBase.protocol &&
          requestedUrl.origin === docsBase.origin &&
          requestedUrl.pathname.startsWith(docsBase.pathname) &&
          /^(?:[\w-]+\/)*[\w.-]+\.html$/.test(page)
        ) {
          src = new URL(page, docsBase);
          src.search = requestedUrl.search;
          src.hash = requestedUrl.hash;
        }
      } catch {
        // Keep the default documentation page for malformed URLs.
      }
    }

    this.src = this.domSanitizer.bypassSecurityTrustResourceUrl(src.href);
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
