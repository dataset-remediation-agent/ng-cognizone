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
    const src = this.route.snapshot.queryParams.src ?? 'assets/docs/model-utils/index.html';
    const docsRoot = new URL('assets/docs/model-utils/', document.baseURI);
    let frameUrl = new URL('index.html', docsRoot);
    if (typeof src === 'string') {
      try {
        const candidate = new URL(src, document.baseURI);
        // The iframe stores absolute URLs when navigating between generated docs pages.
        if (
          (candidate.protocol === 'http:' || candidate.protocol === 'https:') &&
          candidate.origin === window.location.origin &&
          !candidate.username &&
          !candidate.password &&
          candidate.pathname.startsWith(docsRoot.pathname) &&
          /^(?:[\w.-]+\/)*[\w.-]+\.html$/.test(candidate.pathname.slice(docsRoot.pathname.length))
        ) {
          frameUrl = candidate;
        }
      } catch {
        // Malformed links use the documentation index, like other disallowed URLs.
      }
    }
    this.src = this.domSanitizer.bypassSecurityTrustResourceUrl(frameUrl.href);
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
