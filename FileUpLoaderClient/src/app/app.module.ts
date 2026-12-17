import { NgModule, provideZoneChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './services/auth.interceptor';
import { DownloadComponent } from './components/download/download.component';
import { NgbModule, NgbToastModule } from '@ng-bootstrap/ng-bootstrap';
import { ShowAllFileComponent } from './components/show-all-file/show-all-file.component';
import { ModalPictureComponent } from './components/modal-picture/modal-picture.component';
import { DeleteFileComponent } from './components/delete-file/delete-file.component';
import { ModalVideoComponent } from './components/modal-video/modal-video.component';
import { ModalFileDataEditComponent } from './components/modal-file-data-edit/modal-file-data-edit.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { NotfoundComponent } from './components/notfound/notfound.component';
import { ForbiddenComponent } from './components/forbidden/forbidden.component';
import { RegisterComponent } from './components/register/register.component';
import { UserListComponent } from './components/user-list/user-list.component';
import { ModalEditUserComponent } from './components/modal-edit-user/modal-edit-user.component';
import { MatIconModule} from '@angular/material/icon';
import { MatButtonModule} from '@angular/material/button';
import { MatBadgeModule} from '@angular/material/badge';
import { NotificationCenterComponent } from './components/notification-center.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { AboutComponent } from './components/about/about.component';

import { UiTextPipe } from './shared/ui-text.pipe';
import { SortHeaderComponent } from './shared/sort-header.component';
import { LoadingIndicatorComponent } from './shared/loading-indicator.component';
import { UiDatePipe } from './shared/ui-date.pipe';
import { LocalizedPaginator } from './shared/localized-paginator';
import { ListFilterComponent } from './shared/list-filter/list-filter.component';
import { ProfileComponent } from './components/profile/profile.component';
import { AdminComponent } from './components/admin/admin.component';
import { AuditLogComponent } from './components/admin/audit-log.component';

@NgModule({
  declarations: [
    AppComponent,
    ListFilterComponent,
    ProfileComponent,
    AdminComponent,
    AuditLogComponent,
    NotificationCenterComponent,
    DownloadComponent,
    ShowAllFileComponent,
    ModalPictureComponent,
    DeleteFileComponent,
    ModalVideoComponent,
    ModalFileDataEditComponent,
    LoginComponent,
    HomeComponent,
    NotfoundComponent,
    ForbiddenComponent,
    RegisterComponent,
    UserListComponent,
    ModalEditUserComponent,
    AboutComponent,

  ],
  imports: [
    BrowserModule,
    UiTextPipe,
    SortHeaderComponent,
    LoadingIndicatorComponent,
    UiDatePipe,
    AppRoutingModule,    
    FormsModule,
    NgbModule,
    BrowserAnimationsModule,
    MatPaginatorModule,
    MatTableModule,
    MatBadgeModule, MatButtonModule, MatIconModule,
    NgbToastModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatCardModule,

  ],
  providers: [provideZoneChangeDetection(), provideHttpClient(withInterceptors([authInterceptor])),
    { provide: MatPaginatorIntl, useClass: LocalizedPaginator }],
  bootstrap: [AppComponent]
})
export class AppModule { }
