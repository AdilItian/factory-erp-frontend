/** Several choices in one parameter: `DRAFT,CONFIRMED`. A comma inside a choice is kept as %2C. */
export const splitChoices = (value) =>
  value ? value.split(',').map((choice) => choice.replaceAll('%2C', ',')) : [];

export const joinChoices = (choices) =>
  choices.map((choice) => choice.replaceAll(',', '%2C')).join(',') || null;
