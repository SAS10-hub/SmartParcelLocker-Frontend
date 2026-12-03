import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParcelHistory } from './parcel-history';

describe('ParcelHistory', () => {
  let component: ParcelHistory;
  let fixture: ComponentFixture<ParcelHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParcelHistory]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParcelHistory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
