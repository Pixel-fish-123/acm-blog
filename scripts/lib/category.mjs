// 分类目录名 → 展示名（洛谷风格中文平台名）
export function categoryName(dir) {
  if (dir === '专题') return '专题'
  if (dir === 'greedy_tuition') return '贪心入门'
  if (dir === 'original_problems') return '原创题'
  if (dir === 'useful_maths_conclusions') return '好用的数学结论'
  if (dir === 'ccpc2026_provincal_contest_jiangsu_province') return 'CCPC 2026（江苏省赛）'
  if (dir === 'ccpc_2024_online') return 'CCPC 2024 网络赛'
  const m = dir.match(/^nowcoder_summer_holiday_competition(\d*)$/)
  if (m) return `2026牛客暑假多校联赛（第${m[1] || '1'}场）`
  if (dir.startsWith('nowcoder')) return '牛客' + dir.replace(/^nowcoder_?/, '')
  const mi = dir.match(/^icpc_(\d{4})_online(?:_ver(\d))?$/)
  if (mi) return `ICPC ${mi[1]} 网络赛` + (mi[2] ? `（第${mi[2]}场）` : '')
  const mh = dir.match(/^icpc_(\d{4})_henan$/)
  if (mh) return `ICPC ${mh[1]} 区域赛（河南）`
  const mc = dir.match(/^ccpc_(\d{4})_invitation_zhengzhou$/)
  if (mc) return `CCPC ${mc[1]} 邀请赛（郑州）`
  if (dir.startsWith('codeforces')) return 'Codeforces'
  if (dir.startsWith('luogu')) return '洛谷'
  if (dir.startsWith('atcoder')) return 'AtCoder'
  if (dir.startsWith('leetcode')) return 'LeetCode'
  if (dir.startsWith('hdu')) return 'HDU'
  return dir
}
