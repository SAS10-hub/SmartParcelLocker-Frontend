import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { GoogleMapsModule } from '@angular/google-maps';
import { Station } from './station';
import { testProviders } from '../../testing/test-providers';

describe('Station', () => {
  let component: Station;
  let fixture: ComponentFixture<Station>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Station],
      providers: testProviders
    })
    // No Google Maps script in tests: remove the map module
    .overrideComponent(Station, {
      remove: { imports: [GoogleMapsModule] },
      add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(Station);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});