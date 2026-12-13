import { Component, OnDestroy, OnInit } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { Subscription } from 'rxjs';
import { DataFile } from 'src/app/interfaces/datafile.model';
import { FileDataService } from 'src/app/services/file-data.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';

@Component({
  selector: 'app-show-all-file',
  standalone: false,
  templateUrl: './show-all-file.component.html',
  styleUrls: ['./show-all-file.component.css']
})
export class ShowAllFileComponent implements OnInit, OnDestroy {
  readonly displayedColumns = ['content', 'details', 'options'];
  dFiles: DataFile[] = [];
  filterName = 'All Files';
  fileNameSearch = '';
  isDescendingOrder = false;
  totalCount = 0;
  currentPage = 0;
  pageSize = 5;
  private selectedType = 'all';
  private request?: Subscription;

  constructor(private files: FileDataService, private notifications: NotificationService) {}

  ngOnInit(): void { this.loadFiles(); }
  ngOnDestroy(): void { this.request?.unsubscribe(); }

  getAllData(): void { this.getFilterTypeData('all', 'All Files'); }

  getFilterTypeData(type: string, label: string): void {
    this.selectedType = type;
    this.filterName = label;
    this.getFilterNameData();
  }

  getFilterNameData(): void {
    this.currentPage = 0;
    this.loadFiles();
  }

  setSort(descending: boolean): void {
    this.isDescendingOrder = descending;
    this.getFilterNameData();
  }

  handlePageEvent(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadFiles();
  }

  updateAfterModification(updated: boolean): void {
    if (updated)
      this.loadFiles();
  }

  private loadFiles(): void {
    this.request?.unsubscribe();
    this.request = this.files.getDataFile({
      page: this.currentPage,
      pageSize: this.pageSize,
      selectedType: this.selectedType,
      isDescendingOrder: this.isDescendingOrder,
      filterNameSearch: this.fileNameSearch.trim()
    }).subscribe({
      next: result => {
        this.totalCount = result.summary.totalCount;
        const lastPage = Math.max(0, result.summary.totalPages - 1);
        if (this.currentPage > lastPage) {
          this.currentPage = lastPage;
          queueMicrotask(() => this.loadFiles());
        }
        else {
          this.dFiles = result.listOfData;
        }
      },
      error: error => this.notifications.showError(apiError(error, 'The files could not be loaded.'))
    });
  }
}
