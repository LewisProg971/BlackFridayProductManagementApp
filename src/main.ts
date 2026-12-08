import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';

registerLocaleData(localeFr);

bootstrapApplication(App, {
  providers: [provideHttpClient(), { provide: LOCALE_ID, useValue: 'fr-FR' }],
}).catch(console.error);
