import { Pipe, PipeTransform } from '@angular/core';
import { getVersionStatusLabel } from '../constants/labels';

@Pipe({ name: 'versionStatusLabel', standalone: true })
export class VersionStatusLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (value == null || value === '') return '';
    return getVersionStatusLabel(value);
  }
}
