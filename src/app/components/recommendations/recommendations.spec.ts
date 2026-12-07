import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Recommendations } from './recommendations';
import { testProviders } from '../../testing/test-providers';

describe('Recommendations', () => {
  let component: Recommendations;
  let fixture: ComponentFixture<Recommendations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Recommendations],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(Recommendations);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
