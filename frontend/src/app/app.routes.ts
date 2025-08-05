import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ProfileComponent } from './profile/profile.component';
import { InquiryComponent } from './inquiry/inquiry.component';
import { SalesOrderComponent } from './saleorder/saleorder.component';
import { DeliveryComponent } from './delivery/delivery.component';
import { InvoiceComponent } from './invoice/invoice.component';
import { PayageComponent } from './payage/payage.component';
import { MemoComponent } from './memo/memo.component';
import { DashboardHomeComponent } from './dashboard-home/dashboard-home.component';

// CORRECTED: Import 'AllsalesComponent' as it's the actual exported class name
import { AllsalesComponent } from './overallsales/overallsales.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard/:kunnr', // This is where :kunnr is defined
    component: DashboardComponent,
    children: [
      { path: '', component: DashboardHomeComponent },  // default child route
      { path: 'profile', component: ProfileComponent },
      { path: 'inquiry', component: InquiryComponent },
      { path: 'salesorder', component: SalesOrderComponent },
      { path: 'delivery' , component: DeliveryComponent },
      { path: 'invoice', component: InvoiceComponent },
      { path: 'payage', component: PayageComponent },
      { path: 'memo', component: MemoComponent },
      { path: 'overallsales', component: AllsalesComponent }, 
  
    ]
  },
  { path: '**', redirectTo: 'login' }
];
