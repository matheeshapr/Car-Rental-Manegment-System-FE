import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarTypes } from './car-types';

describe('CarTypes', () => {
  let component: CarTypes;
  let fixture: ComponentFixture<CarTypes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarTypes],
    }).compileComponents();

    fixture = TestBed.createComponent(CarTypes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
