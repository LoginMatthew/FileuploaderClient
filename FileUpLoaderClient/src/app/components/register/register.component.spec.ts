import { ActivatedRoute } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AppModule } from '../../app.module';
import { UserDataService } from '../../services/user.data.service';
import { RegisterComponent } from './register.component';

describe('RegisterComponent account approval', () => {
  it('requires an email and shows pending approval for public accounts', () => {
    const registration = jasmine.createSpy('registerUser').and.returnValue(of({ isApproved: false }));
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { data: {} } } },
        { provide: UserDataService, useValue: { registerUser: registration } }
      ]
    });
    const fixture = TestBed.createComponent(RegisterComponent);
    const component = fixture.componentInstance;
    component.registerForm.patchValue({
      userName: 'guest', email: 'invalid', password: 'valid-test-password', confirmPassword: 'valid-test-password',
      role: 'Administrator'
    });
    component.registerNewUser();
    expect(registration).not.toHaveBeenCalled();

    component.registerForm.patchValue({ email: 'guest@example.test' });
    component.registerNewUser();
    fixture.detectChanges();
    expect(registration).toHaveBeenCalledOnceWith({
      userName: 'guest', email: 'guest@example.test', password: 'valid-test-password', role: 'Guest'
    });
    expect(component.awaitingApproval).toBeTrue();
    expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
  });
});
