import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, timeout } from 'rxjs';
import { DataFile } from '../../interfaces/datafile.model';
import { PageResult } from '../../interfaces/PaginationData';
import { apiError } from '../../services/api-error';
import { AuthenticationService } from '../../services/authentication.service';
import { FileDataService } from '../../services/file-data.service';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  readonly recent = signal<PageResult<DataFile> | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  private readonly destroyRef = inject(DestroyRef);

  constructor(public readonly auth: AuthenticationService, private files: FileDataService) {}

  ngOnInit(): void {
    this.loadRecentFiles();
  }

  loadRecentFiles(): void {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.files.getDataFile({
      page: 0,
      pageSize: 5,
      selectedType: 'all',
      sortBy: 'created',
      isDescendingOrder: true,
      filterNameSearch: ''
    }).pipe(
      timeout({ first: 15000 }),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: result => this.recent.set(result),
      error: error => this.error.set(apiError(error, 'errorFilesLoad'))
    });
  }

  fileIcon(type: string): string {
    if (type.startsWith('image/')) {
      return 'bi-file-earmark-image';
    }
    if (type.startsWith('video/')) {
      return 'bi-file-earmark-play';
    }
    if (type.startsWith('audio/')) {
      return 'bi-file-earmark-music';
    }

    return 'bi-file-earmark';
  }
}
