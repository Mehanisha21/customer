// src/app/memo/memo.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common'; // For ngIf, ngFor
import { MemoService, MemoData } from './memo.service'; // Correct path to service



@Component({
  selector: 'app-memo',
  standalone: true,
  imports: [CommonModule], // Import CommonModule for structural directives
  templateUrl: './memo.component.html',
  styleUrl: './memo.component.css'
})
export class MemoComponent implements OnInit {
scrollLeft() {
throw new Error('Method not implemented.');
}
  userId: string | null = null;
  memoData: MemoData[] = [];
  isLoading: boolean = true;
  errorMessage: string | null = null;
  // memoService: any; // <--- REMOVE OR COMMENT OUT THIS LINE

  constructor(
    private route: ActivatedRoute,
    private memoService: MemoService // <--- YOU NEED TO INJECT IT HERE
  ) { }

  ngOnInit(): void {
    this.route.parent?.paramMap.subscribe(params => {
      this.userId = params.get('kunnr');

      if (this.userId) {
        console.log('MemoComponent: Fetching data for User ID:', this.userId);
        this.fetchMemoData(this.userId);
      } else {
        this.errorMessage = 'User ID (Kunnr) not found in route. Please ensure the URL is correct.';
        this.isLoading = false;
        console.error(this.errorMessage);
      }
    });
  }

  fetchMemoData(userId: string): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.memoService.getMemoData(userId).subscribe({
      next: (data: any) => {
        this.memoData = data;
        this.isLoading = false;
        console.log('Memo Data Fetched:', this.memoData);
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to load credit/debit memo data. Please try again later.';
        this.isLoading = false;
        console.error('Error fetching memo data:', err);
      }
    });
  }
}