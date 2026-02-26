import { Pipe, PipeTransform } from '@angular/core';
import { getBotTypeLabel } from '../constants/labels';

@Pipe({ name: 'botTypeLabel', standalone: true })
export class BotTypeLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (value == null || value === '') return '';
    return getBotTypeLabel(value);
  }
}
