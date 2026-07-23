import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { Login } from './login';

@Component({ standalone: true, template: '' })
class DashboardStub {}

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let auth: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['login']);
    auth.login.and.returnValue(of({
      token: 'jwt-token',
      user: {
        id: 'u1',
        name: 'Demo Driver',
        email: 'driver@example.com',
        role: 'user',
        isEmailVerified: true,
      },
    }));

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([{ path: 'dashboard', component: DashboardStub }]),
        { provide: AuthService, useValue: auth },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
  });

  it('calls AuthService.login when the valid form is submitted by clicking the button', () => {
    spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    fixture.componentInstance.form.setValue({
      email: 'driver@example.com',
      password: 'Driver123!',
    });
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    button.click();

    expect(auth.login).toHaveBeenCalledOnceWith({
      email: 'driver@example.com',
      password: 'Driver123!',
    });
  });
});
