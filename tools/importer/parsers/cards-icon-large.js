/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-icon-large -> block "Cards Icon (large)" (class: cards-icon large)
 * Source: div.flex-container.no-theme > .flex-cards-tweak:has(> .feed-unit-container)
 *   (Device Partner Center illustrated feed units)
 * Model: same as cards-icon, 2 columns, one row per card:
 *   cell 1: illustration image
 *   cell 2: heading (linked when the card has a link), text, optional links
 * Delegates to the cards-icon parser and only sets the block option.
 */
import parseCardsIcon from './cards-icon.js';

export default function parse(element, context) {
  const parent = element.parentNode;
  const next = element.nextSibling;
  parseCardsIcon(element, context);
  const block = next ? next.previousSibling : parent && parent.lastChild;
  const nameCell = block && block.querySelector && block.querySelector('tr > th, tr > td');
  if (nameCell) nameCell.textContent = 'Cards Icon (large)';
}
