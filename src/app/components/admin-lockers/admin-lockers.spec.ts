import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLockers } from './admin-lockers';
import { testProviders } from '../../testing/test-providers';

describe('AdminLockers', () => {
  let component: AdminLockers;
  let fixture: ComponentFixture<AdminLockers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLockers],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminLockers);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
