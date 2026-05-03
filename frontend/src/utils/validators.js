/**
 * validators.js
 * Step completion checks and validation utilities
 */

export const validators = {
  // Check if product type is selected
  isProductTypeValid(productType) {
    return ['ebook', 'blueprint'].includes(productType);
  },

  // Check if idea is sufficiently refined
  isIdeaRefined(idea) {
    return idea && idea.trim().length >= 50;
  },

  // Check if outline exists and is valid
  isOutlineValid(outline) {
    return outline && outline.length > 0;
  },

  // Check if content has been generated
  isContentGenerated(content) {
    return content && content.trim().length > 0;
  },

  // Check if all required fields are filled
  isStepComplete(stepName, data) {
    const checks = {
      productType: () => this.isProductTypeValid(data.productType),
      ideaRefinement: () => this.isIdeaRefined(data.idea),
      outlineReview: () => this.isOutlineValid(data.outline),
      contentGeneration: () => this.isContentGenerated(data.content),
    };

    return checks[stepName] ? checks[stepName]() : false;
  },
};
