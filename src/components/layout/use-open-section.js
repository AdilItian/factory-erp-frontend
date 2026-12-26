import { useState } from 'react';

/**
 * One menu section is open at a time. It follows the page you are on until you
 * open or close one yourself, and follows again once you move to another section.
 */
export function useOpenSection(currentId) {
  const [choice, setChoice] = useState({ madeIn: currentId, openId: currentId });
  const openId = choice.madeIn === currentId ? choice.openId : currentId;
  const toggle = (id) => setChoice({ madeIn: currentId, openId: id === openId ? null : id });
  return [openId, toggle];
}
