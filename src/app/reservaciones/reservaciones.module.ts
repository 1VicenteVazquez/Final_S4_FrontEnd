import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../material/material.module';
import { ReservacionesRoutingModule } from './reservaciones-routing.module';
import { ReservaListComponent } from './reserva-list/reserva-list.component';
import { ReservaFormComponent } from './reserva-form/reserva-form.component';

@NgModule({
  declarations: [ReservaListComponent, ReservaFormComponent],
  imports: [CommonModule, ReactiveFormsModule, MaterialModule, ReservacionesRoutingModule]
})
export class ReservacionesModule { }
