import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { HuespedFormComponent } from './huesped-form/huesped-form.component';
import { HuespedesRoutingModule } from './huespedes-routing.module';
import { MaterialModule } from '../material/material.module';
import { HuespedListComponent } from './huesped-list/huesped-list.component';

@NgModule({
  declarations: [
    HuespedFormComponent,
    HuespedListComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    HuespedesRoutingModule,
    MaterialModule
  ]
})
export class HuespedesModule { }
