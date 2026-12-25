import { format } from 'date-fns';
import { getEntityId } from './entity';

/** Today, in the form dates are stored in. */
export const todayValue = () => format(new Date(), 'yyyy-MM-dd');

/** Where new orders and jobs start: the first factory, or the first location if there is none. */
export function mainLocationId(locations = []) {
  const main = locations.find((row) => row.type === 'FACTORY') ?? locations[0];
  return main ? getEntityId(main) : '';
}
