import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  userId = '';
  passKey = '';
  isSubmitting = false;
  message = '';
  kunnr: any;

  constructor(private http: HttpClient, private router: Router) {}

  onLogin() {
    if (this.isSubmitting) return;

    this.isSubmitting = true;

    this.http.post<any>('http://localhost:3000/api/login', {
      userId: this.userId,
      passKey: this.passKey
    }).subscribe({
      next: (res) => {
        if (res && res.success) {
          this.router.navigate(['/dashboard', this.userId]);
        } else {
          this.message = 'Invalid credentials';
        }
        this.isSubmitting = false;
      },
      error: () => {
        this.message = 'Login failed';
        this.isSubmitting = false;
      }
    });
  }
}
