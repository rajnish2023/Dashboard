/**
 * Real-time SEO Score Calculator utility
 */
export const calculateSEOScore = (post, focusKeyword = '') => {
  let score = 0;
  const checks = [];

  const containsKeyword = (text, kw) => {
    if (!text || !kw) return false;
    return text.toLowerCase().includes(kw.toLowerCase());
  };

  // 1. Title Length check
  const titleLen = post.title?.length || 0;
  if (titleLen >= 50 && titleLen <= 60) {
    score += 15;
    checks.push({ id: 'title-len', passed: true, text: 'Title length is ideal (50-60 characters).' });
  } else if (titleLen > 0) {
    score += 8;
    checks.push({ id: 'title-len', passed: false, text: `Title length is ${titleLen} characters (Aim for 50-60).` });
  } else {
    checks.push({ id: 'title-len', passed: false, text: 'Title is empty.' });
  }

  // 2. Meta Description Length check
  const metaDescLen = post.metaDescription?.length || 0;
  if (metaDescLen >= 120 && metaDescLen <= 160) {
    score += 15;
    checks.push({ id: 'meta-desc-len', passed: true, text: 'Meta Description length is ideal (120-160 characters).' });
  } else if (metaDescLen > 0) {
    score += 8;
    checks.push({ id: 'meta-desc-len', passed: false, text: `Meta Description is ${metaDescLen} characters (Aim for 120-160).` });
  } else {
    checks.push({ id: 'meta-desc-len', passed: false, text: 'Meta Description is empty.' });
  }

  // 3. Focus Keyword checks
  const kwClean = focusKeyword.trim();
  if (kwClean !== '') {
    // Focus Keyword in Title
    if (containsKeyword(post.title, kwClean)) {
      score += 15;
      checks.push({ id: 'kw-title', passed: true, text: 'Focus keyword found in Title.' });
    } else {
      checks.push({ id: 'kw-title', passed: false, text: 'Focus keyword not found in Title.' });
    }

    // Focus Keyword in Meta Description
    if (containsKeyword(post.metaDescription, kwClean)) {
      score += 15;
      checks.push({ id: 'kw-desc', passed: true, text: 'Focus keyword found in Meta Description.' });
    } else {
      checks.push({ id: 'kw-desc', passed: false, text: 'Focus keyword not found in Meta Description.' });
    }

    // Focus Keyword in Slug
    if (containsKeyword(post.slug, kwClean)) {
      score += 15;
      checks.push({ id: 'kw-slug', passed: true, text: 'Focus keyword found in URL Slug.' });
    } else {
      checks.push({ id: 'kw-slug', passed: false, text: 'Focus keyword not found in URL Slug.' });
    }

    // Focus Keyword in Content
    const plainContent = post.content ? post.content.replace(/<[^>]*>/g, '') : '';
    if (containsKeyword(plainContent, kwClean)) {
      score += 15;
      checks.push({ id: 'kw-content', passed: true, text: 'Focus keyword found in Content.' });
    } else {
      checks.push({ id: 'kw-content', passed: false, text: 'Focus keyword not found in Content.' });
    }
  } else {
    checks.push({ id: 'kw-setup', passed: false, text: 'Enter a Focus Keyword to test keyword targeting.' });
  }

  // 4. Content Word Count check
  const plainContent = post.content ? post.content.replace(/<[^>]*>/g, '') : '';
  const wordCount = plainContent.trim() ? plainContent.trim().split(/\s+/).length : 0;
  if (wordCount >= 300) {
    score += 10;
    checks.push({ id: 'word-count', passed: true, text: `Content has good length (${wordCount} words).` });
  } else if (wordCount > 0) {
    score += 5;
    checks.push({ id: 'word-count', passed: false, text: `Content has ${wordCount} words (Aim for 300+ words).` });
  } else {
    checks.push({ id: 'word-count', passed: false, text: 'Content is empty.' });
  }

  return { score, checks };
};
