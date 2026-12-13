import { AppModule } from '../../app.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalFileDataEditComponent } from './modal-file-data-edit.component';

describe('ModalFileDataEditComponent', () => {
  let component: ModalFileDataEditComponent;
  let fixture: ComponentFixture<ModalFileDataEditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppModule]
    });
    fixture = TestBed.createComponent(ModalFileDataEditComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput("dataFile", { id: "file", name: "Test" });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
