/**
 * AIRehber — Global Topic Registry
 * Must load before all js/topics/*.js modules.
 */
window.AIREHBER_TOPICS = [];
window.registerTopic = function (topic) {
  if (!topic || typeof topic !== "object") return;
  window.AIREHBER_TOPICS.push(topic);
};
