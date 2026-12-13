import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { AppModule } from './app.module';

describe('AppComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [AppModule] }));

  it('creates the app and shows sign-in while signed out', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.title).toBe('FileUpLoaderClient');
    expect((fixture.nativeElement as HTMLElement).querySelector('a[href="/login"]')?.textContent).toContain('Login');
  });
});
