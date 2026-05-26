import { Injectable } from '@angular/core';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../constants/environment';

/**
 * Configuracion runtime cargada al boot desde /assets/config.json.
 *
 * Permite deployar el MISMO bundle en dev/staging/prod cambiando solo
 * un archivo (config.json) o variables de entorno del contenedor.
 *
 * En el entorno docker, el entrypoint del contenedor reescribe config.json
 * desde variables de entorno (API_BASE_URL, AUTH_API_URL) antes de levantar nginx.
 */
export interface RuntimeConfig {
  apiBaseUrl: string;
  authApiBaseUrl: string;
  apiVersionPrefix: string;
}

@Injectable({ providedIn: 'root' })
export class RuntimeConfigService {
  private cfg: RuntimeConfig = {
    apiBaseUrl: environment.apiUrl,
    authApiBaseUrl: environment.authApiUrl,
    apiVersionPrefix: environment.apiVersionPrefix
  };

  /** HttpBackend (no interceptores) para evitar dependencia circular con AuthInterceptor. */
  constructor(private httpBackend: HttpBackend) {}

  /**
   * Carga /assets/config.json y mergea con defaults.
   * Si el archivo no existe (404) o el JSON es invalido, se usan los defaults del environment.
   * Esto se llama UNA VEZ desde APP_INITIALIZER antes de bootstrap.
   */
  async load(): Promise<void> {
    const http = new HttpClient(this.httpBackend);
    try {
      const remote = await firstValueFrom(
        http.get<Partial<RuntimeConfig>>('/assets/config.json')
      );
      if (remote) {
        if (typeof remote.apiBaseUrl === 'string') this.cfg.apiBaseUrl = remote.apiBaseUrl;
        if (typeof remote.authApiBaseUrl === 'string') this.cfg.authApiBaseUrl = remote.authApiBaseUrl;
        if (typeof remote.apiVersionPrefix === 'string' && remote.apiVersionPrefix.startsWith('/'))
          this.cfg.apiVersionPrefix = remote.apiVersionPrefix;
      }
    } catch {
      // Sin config.json: usamos defaults del environment.
    }
  }

  get apiBaseUrl(): string { return this.cfg.apiBaseUrl; }
  get authApiBaseUrl(): string { return this.cfg.authApiBaseUrl; }
  get apiVersionPrefix(): string { return this.cfg.apiVersionPrefix; }
}

/** Factory para APP_INITIALIZER. */
export function initRuntimeConfig(rc: RuntimeConfigService): () => Promise<void> {
  return () => rc.load();
}
