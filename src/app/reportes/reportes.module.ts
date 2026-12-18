import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MaterialModule } from '../material/material.module';
import { ReportesRoutingModule } from './reportes-routing.module';
import { ReportesComponent } from './reportes.component';
import { ReporteListComponent } from './reporte-list/reporte-list.component';

@NgModule({
  declarations: [ReportesComponent, ReporteListComponent],
  imports: [CommonModule, MaterialModule, MatTabsModule, ReportesRoutingModule]
})
export class ReportesModule { }
