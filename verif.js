export function verify(id) {
    const array_id = [
        '1470767079090294827',
        '1460144009736487027'
    ];
    const index = array_id.indexOf(id);
    return index !== -1 ? index : false;
}
export function url_banner(grupIndex) {
    const obj_url = {
        0: 'https://github.com/paraccode-byte/banner/blob/main/testing.jpg?raw=true',
        1: 'https://github.com/paraccode-byte/banner/blob/main/testing2.jpg?raw=true'
    }
    return obj_url[grupIndex];
}

export function nameBot(grupIndex) {
    const obj_name = {
        0: 'Stanley lowkey',
        1: 'My Rust'
    }
    return obj_name[grupIndex];
}