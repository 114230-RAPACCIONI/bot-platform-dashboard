import { Pipe, PipeTransform } from '@angular/core';
import { getPlanLabel } from '../constants/labels';

@Pipe({ name: 'planLabel', standalone: true })
export class PlanLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (value == null || value === '') return '';
    return getPlanLabel(value);
  }
}
