import { Component, Input } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],  // ✅ Add RouterModule
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
   @Input() userId: string | null = null;

  constructor(private router: Router) {}

  openProfile() {
    console.log('Navigating to profile with userId:', this.userId);
    this.router.navigate(['/profile', this.userId]);
  }
}
