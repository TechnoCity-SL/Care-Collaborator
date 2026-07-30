export default {
  routes: [
    {
      method: 'GET',
      path: '/article-taxonomy/categories',
      handler: 'article-taxonomy.categories',
      config: {
        auth: false,
      },
    },
    {
      method: 'GET',
      path: '/article-taxonomy/tags',
      handler: 'article-taxonomy.tags',
      config: {
        auth: false,
      },
    },
  ],
};
