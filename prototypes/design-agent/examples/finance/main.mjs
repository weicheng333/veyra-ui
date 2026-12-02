const quotes = [{ symbol: 'DEMO-A', price: '102.40' }, { symbol: 'DEMO-B', price: '98.15' }]
const transactions = [
  { symbol: 'DEMO-A', type: '买入', quantity: 12 },
  { symbol: 'DEMO-B', type: '卖出', quantity: 4 },
  { symbol: 'DEMO-A', type: '卖出', quantity: 3 },
]
const filter = document.getElementById('symbol')
function render() {
  const query = filter.value.trim().toUpperCase()
  const visible = transactions.filter(row => row.symbol.includes(query))
  document.getElementById('transactions').replaceChildren(...visible.map(row => {
    const item = document.createElement('li')
    item.textContent = row.symbol + ' · ' + row.type + ' · ' + row.quantity + ' 份'
    return item
  }))
  document.getElementById('result-count').textContent = visible.length + ' 条记录'
}
for (const quote of quotes) {
  const item = document.createElement('li')
  const action = document.createElement('button')
  action.textContent = quote.symbol + ' · ' + quote.price
  action.addEventListener('click', () => {
    filter.value = quote.symbol
    render()
    document.getElementById('ledger').focus()
    document.getElementById('ledger').scrollIntoView({ block: 'start' })
  })
  item.append(action)
  document.getElementById('quote-list').append(item)
}
filter.addEventListener('input', render)
render()
