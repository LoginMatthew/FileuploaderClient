import { AppModule } from '../../app.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileDataCreaterComponent } from './file-data-creater.component';

describe('FileDataCreaterComponent', () => {
  let component: FileDataCreaterComponent;
  let fixture: ComponentFixture<FileDataCreaterComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppModule]
    });
    fixture = TestBed.createComponent(FileDataCreaterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
