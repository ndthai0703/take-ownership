import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'

export default function Confirmation() {
  const { code } = useParams()
  return (
    <div className="panel confirm">
      <h1>Đặt hàng thành công</h1>
      <p>Mã đơn của bạn:</p>
      <p className="mono big-code">{code}</p>
      <p className="hint">Chúng tôi sẽ gọi xác nhận. Cảm ơn bạn.</p>
      <Link to="/" className="btn primary">Về trang chủ</Link>
    </div>
  )
}
