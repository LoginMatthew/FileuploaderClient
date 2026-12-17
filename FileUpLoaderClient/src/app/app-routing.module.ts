import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ShowAllFileComponent } from './components/show-all-file/show-all-file.component';
import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { AuthGuard } from './services/guards/auth.guard';
import { NotfoundComponent } from './components/notfound/notfound.component';
import { ForbiddenComponent } from './components/forbidden/forbidden.component';
import { UserGuard } from './services/guards/user.guard';
import { RegisterComponent } from './components/register/register.component';
import { UserListComponent } from './components/user-list/user-list.component';
import { AboutComponent } from './components/about/about.component';

import { guestGuard } from './services/guards/guest.guard';
import { adminGuard } from './services/guards/admin.guard';
import { ProfileComponent } from './components/profile/profile.component';
import { AdminComponent } from './components/admin/admin.component';

const routes: Routes = [
  {
    path: 'upload',
    loadComponent: () => import('./components/file-upload/file-upload.component').then(module => module.FileUploadComponent),
    canActivate: [AuthGuard, UserGuard]
  },
  { path: 'fileDataToUpload', redirectTo: 'upload', pathMatch: 'full' },
  { path: 'multiplefileupload', redirectTo: 'upload?mode=multiple', pathMatch: 'full' },
  {path: "showAllData", component:ShowAllFileComponent, canActivate:[AuthGuard]},
  {path: "showUser", component:UserListComponent, canActivate:[AuthGuard]},
  {path: "login", component:LoginComponent, canActivate: [guestGuard]},
  {path: "register", component:RegisterComponent, canActivate: [guestGuard]},
  {path: "profile", component:ProfileComponent, canActivate: [AuthGuard]},
  {path: "admin/accounts/new", component:RegisterComponent, canActivate: [adminGuard], data: { admin: true }},
  {path: "admin", component:AdminComponent, canActivate: [adminGuard]},
  {path: "about", component:AboutComponent, canActivate: [AuthGuard]},
  {path: '404', component:NotfoundComponent},
  {path: "home", component:HomeComponent, canActivate: [AuthGuard]},
  {path: 'forbidden', component: ForbiddenComponent},
  {path:"", redirectTo: "/home", pathMatch: "full"},
  {path: '**', redirectTo: '/404', pathMatch: 'full'}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
