import { Pipe, PipeTransform } from '@angular/core';
import { getDeliveryStatusLabel } from '../constants/labels';

@Pipe({ name: 'deliveryStatusLabel', standalone: true })
export class DeliveryStatusLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (value == null || value === '') return '';
    return getDeliveryStatusLabel(value);
  }
}
