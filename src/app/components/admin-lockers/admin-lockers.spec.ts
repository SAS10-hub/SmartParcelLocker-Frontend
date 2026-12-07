import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLockers } from './admin-lockers';

describe('AdminLockers', () => {
  let component: AdminLockers;
  let fixture: ComponentFixture<AdminLockers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLockers]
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
