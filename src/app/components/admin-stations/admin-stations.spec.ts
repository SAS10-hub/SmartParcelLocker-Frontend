import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminStations } from './admin-stations';
import { testProviders } from '../../testing/test-providers';

describe('AdminStations', () => {
  let component: AdminStations;
  let fixture: ComponentFixture<AdminStations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminStations],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminStations);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
