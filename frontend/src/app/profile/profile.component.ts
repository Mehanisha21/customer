// profile.component.ts
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProfileService } from './profile.service';
import { catchError, switchMap, tap, finalize } from 'rxjs/operators';
import { of, Subscription } from 'rxjs';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit, OnDestroy {
  profileData: any = null;
  kunnr: string | null = null;
  loading: boolean = false;
  errorMessage: string | null = null;
  private profileSubscription: Subscription | null = null;

  constructor(
    private route: ActivatedRoute,
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // FIX: Access the 'kunnr' parameter from the parent route
    this.kunnr = this.route.parent!.snapshot.paramMap.get('kunnr');
    
    console.log('DEBUG: KUNNR from route is:', this.kunnr);

    if (this.kunnr) {
      this.fetchProfile(this.kunnr);
    } else {
      this.errorMessage = 'No customer ID (kunnr) provided in the URL.';
    }
  }

  private fetchProfile(kunnr: string): void {
    this.loading = true;
    this.errorMessage = null; // Clear any previous errors

    this.profileSubscription = this.profileService.getProfile(kunnr).pipe(
      tap(data => {
        this.profileData = data;
        this.cdr.detectChanges();
      }),
      catchError(err => {
        console.error('Profile fetch error:', err);
        this.errorMessage = 'Failed to load profile data.';
        this.profileData = null;
        return of(null);
      }),
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe();
  }
  
  ngOnDestroy(): void {
    if (this.profileSubscription) {
      this.profileSubscription.unsubscribe();
    }
  }
}