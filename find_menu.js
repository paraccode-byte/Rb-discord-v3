export const menu_array = [
    '.grupmenu', '.stikermenu', '.adminmenu',
    '.islamimenu', '.imgmenu', '.vidiomenu',
    '.topupmenu', '.pulsamenu', '.vocermenu',
    '.musikmenu', '.chatanimemenu', '.animemenu', '.gamemenu',
    '.listgame', '.liststiker'
]

export function find_list(msg){
    const msg_slice = msg.replace('.', '').replace('menu', '');
    return `./list/${msg_slice}.txt`;
}