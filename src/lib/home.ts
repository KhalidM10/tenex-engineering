import template from '../templates/home.html?raw';
import { render } from './render';
export const renderHome = (): string => render(template);
