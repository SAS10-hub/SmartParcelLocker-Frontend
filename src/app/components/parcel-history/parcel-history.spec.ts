import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParcelHistory } from './parcel-history';
import { testProviders } from '../../testing/test-providers';

describe('ParcelHistory', () => {
  let component: ParcelHistory;
  let fixture: ComponentFixture<ParcelHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParcelHistory],
      providers: testProviders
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
