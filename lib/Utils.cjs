const fs = require('fs');
const fsPromises = require('fs/promises');
const path = require('path');

class Utils {
  get workingDir() {
    return path.join(process.cwd(), 'at-migrate');
  }
  static async loadJson(filepath) {
    return JSON.parse(await fsPromises.readFile(filepath));
  }
  static async loadJsonSync(filepath) {
    return JSON.parse(fs.readFileSync(filepath));
  }
  
  static async writeJson(filepath, data) {
    return fsPromises.writeFile(filepath, JSON.stringify(data, null, 2));
  }

  static async requestAll(endpoint, options = {}) {
    let page = 1;
    let res;
    const data = [];
    while(true) {
      res = await Utils.request(`${endpoint}?page=${page}`, options);
      if(res.data) data.push(...res.data);
      // stop when we've fetched the last page; a missing/invalid header (NaN) also stops us rather than looping forever
      const pageTotal = Number(res.headers.get('x-adapt-pagetotal'));
      if(!pageTotal || page >= pageTotal) break;
      page++;
    }
    res.data = data;
    return res;
  }
  
  static async request(endpoint, options = {}) {
    if(!options.apiUrl) {
      throw new Error(`No API URL set, cannot request '${endpoint}'`);
    }
    const res = await fetch(`${options.apiUrl}/${endpoint}`, {
      ...options,
      headers: { 'Authorization': `Bearer ${options.authToken}`, ...options.headers }
    });
    let text = '';
    try {
      const decoder = new TextDecoder();
      for await (const chunk of res.body) {
        text += decoder.decode(chunk, { stream: true });
      }
      if(text) res.data = JSON.parse(text)
    } catch(e) {}
    if(!res.ok) {
      // a response that isn't the API's JSON came from something in front of it (a proxy or CDN),
      // and its page usually says which, so keep the start of it
      const page = !res.data && text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
      const e = new Error(res.data?.code ? `${res.data.code}: ${res.data.message}` : `${res.status}: ${res.statusText}${page ? ` (${page})` : ''}`);
      Object.assign(e, { status: res.status, code: res.data?.code, data: res.data?.data });
      throw e;
    }
    return res;
  }

  static async submitForm(apiEndpoint, data, options = { headers: {} }) {
    const form = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      form.append(k, v, !k.endsWith('.zip') ? '' : { filename: path.basename(k), contentType: 'application/zip', knownLength: fs.statSync(k).size })
    })
    const res = await this.request(apiEndpoint, { 
      ...options,
      method: 'POST',
      headers: options.headers || {},
      body: form
    });
    return res.data
  }
}

module.exports = Utils;