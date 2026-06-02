const app = getApp();

function request(method, path, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: app.globalData.baseUrl + path,
      method,
      data,
      header: { 'content-type': 'application/json' },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(res.data);
        else reject(res);
      },
      fail: reject,
    });
  });
}

module.exports = {
  getInstrument: (id) => request('GET', `/api/instruments/${id}`),
  getScales: () => request('GET', '/api/theory/scales'),
  getChords: () => request('GET', '/api/theory/chords'),
  listFavorites: () => request('GET', `/api/favorites?user_id=${app.globalData.userId}`),
  addFavorite: (type, payload) =>
    request('POST', '/api/favorites', { type, payload, user_id: app.globalData.userId }),
  deleteFavorite: (id) => request('DELETE', `/api/favorites/${id}`),
  reportProgress: (module, item, correct) =>
    request('POST', '/api/progress', { module, item, correct, user_id: app.globalData.userId }),
};
