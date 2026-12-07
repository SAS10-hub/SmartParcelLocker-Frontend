import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { GoogleMapsModule } from '@angular/google-maps';
import { Stations } from './stations';
import { testProviders } from '../../testing/test-providers';

describe('Stations', () => {
  let component: Stations;
  let fixture: ComponentFixture<Stations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Stations],
      providers: testProviders
    })
    // No Google Maps script in tests: remove the map module
    .overrideComponent(Stations, {
      remove: { imports: [GoogleMapsModule] },
      add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(Stations);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});