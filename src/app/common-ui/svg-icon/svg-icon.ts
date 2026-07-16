import { Component, input } from '@angular/core';

@Component({
  selector: 'svg[icon]',
  imports: [],
  template: '<svg:use [attr.href]="href"></svg:use>',
})
export class SvgIcon {
  icon = input<string>('')
  get href () {
    return `assets/svg/${this.icon()}.svg#${this.icon()}`;
  }
}
