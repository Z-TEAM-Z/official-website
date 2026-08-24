interface AvatarLoopMember {
  avatar: string;
  id: string;
  name: string;
  profile: string;
}

const assetBase = 'https://z-team-z.github.io/ai-news/about';

const avatarLoopMembers: AvatarLoopMember[] = [
  ['fsiaonma', 'sam', 'member-fsiaonma.png'],
  ['cmtlyt', 'cmtlyt', 'member-cmtlyt.png'],
  ['befool-yang', 'befool-yang', 'member-befool-yang.png'],
  ['cpjcpj', 'cpj', 'member-cpjcpj.png'],
  ['webfanzc', 'skelanimals', 'member-webfanzc.png'],
  ['wshiqyuan', 'wshiqyuan', 'member-wshiqyuan.png'],
  ['13033445320', '好事发生', 'member-13033445320.png'],
  ['1440170257-commits', '1440170257-commits', 'member-1440170257-commits.png'],
  ['1tang1315', '1tang1315', 'member-1tang1315.png'],
  ['3457075514', 'Zteam-useCallback', 'member-3457075514.png'],
  ['admin581', 'Ris to the sun', 'member-admin581.png'],
  ['Arlrq', 'new', 'member-Arlrq.png'],
  ['BitAstray', 'BitAstray', 'member-BitAstray.png'],
  ['breaknine', 'breaknine', 'member-breaknine.png'],
  ['Carry3033', 'Carry3033', 'member-Carry3033.png'],
  ['devsky-66', 'devsky-66', 'member-devsky-66.png'],
  ['dmqweb', 'dumingqing', 'member-dmqweb.png'],
  ['dongkq7', 'dongkq7', 'member-dongkq7.png'],
  ['githubjunming', 'githubjunming', 'member-githubjunming.png'],
  ['HUYUANDONG', 'Dong', 'member-HUYUANDONG.png'],
  ['iamkkcmai', 'iamkkcmai', 'member-iamkkcmai.png'],
  ['inlaid-js', 'inlaid-js', 'member-inlaid-js.png'],
  ['JieleeJie', 'JieleeJie', 'member-JieleeJie.png'],
  ['KeganRay', 'KeganRay', 'member-KeganRay.png'],
  ['kkippy', 'kkippy', 'member-kkippy.png'],
  ['kovsu', 'Konv Suu', 'member-kovsu.png'],
  ['meowmeow555', 'B12', 'member-meowmeow555.png'],
  ['NickJiangDev', 'Nick_Jiang', 'member-NickJiangDev.png'],
  ['qiulengshuo', 'qiulengshuo', 'member-qiulengshuo.png'],
  ['sailornpg', 'sailornpg', 'member-sailornpg.png'],
  ['SatouAkikun', 'Aki', 'member-SatouAkikun.png'],
  ['SuperHHHenry', 'SuperHHHenry', 'member-SuperHHHenry.png'],
  ['tan940641498', 'T_T', 'member-tan940641498.png'],
  ['vitalplayer', 'vitalplayer', 'member-vitalplayer.png'],
  ['y6833', 'yang tianyi', 'member-y6833.png'],
  ['You-5C24', '5C24', 'member-You-5C24.png'],
  ['zayn8888888', 'zayn', 'member-zayn8888888.png'],
  ['zero-years', 'zyear', 'member-zero-years.png'],
  ['zhubaobao', 'zhubaobao', 'member-zhubaobao.png'],
].map(([id, name, filename]) => ({
  avatar: `${assetBase}/${filename}`,
  id,
  name,
  profile: `https://github.com/${id}`,
}));

export { avatarLoopMembers };
export type { AvatarLoopMember };
