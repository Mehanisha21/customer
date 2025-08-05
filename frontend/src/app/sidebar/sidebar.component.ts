import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';


@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  @Input() userId: string | null = null;
  @Output() sidebarToggled = new EventEmitter<boolean>();
  isCollapsed = false;

  constructor(private router: Router) {}

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    this.sidebarToggled.emit(this.isCollapsed); // Emit toggle state
  }

  openProfile(): void {
    if (this.userId) {
      this.router.navigate(['/dashboard', this.userId, 'profile']);
    }
  }

  logout() {
    const confirmed = window.confirm('Are you sure you want to logout?');
    if (confirmed) {
      // Add logout logic (e.g., clear sessionStorage/localStorage)
      this.router.navigate(['/login']);
    }
  }
}
