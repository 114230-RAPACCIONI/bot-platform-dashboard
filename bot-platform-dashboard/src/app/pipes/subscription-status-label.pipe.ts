import { Pipe, PipeTransform } from '@angular/core';
import { getSubscriptionStatusLabel } from '../constants/labels';

@Pipe({ name: 'subscriptionStatusLabel', standalone: true })
export class SubscriptionStatusLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (value == null || value === '') return '';
    return getSubscriptionStatusLabel(value);
  }
}
