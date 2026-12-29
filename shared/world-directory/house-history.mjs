// Older area and town files identify historical groups only by their title.
export const isExtinct = group => group.variant === 'extinct' || /^Ausgestorbene\b/i.test(group.title);
export const isHistorical = group => isExtinct(group) || group.variant === 'historical'
  || /^(?:früher|historisch|antik|ehemalig|ausgestorben|ausgestoßen|entmachtet|vertrieben|weitere überlieferte)/iu.test(group.title?.trim());
